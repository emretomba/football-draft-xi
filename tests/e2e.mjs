// Football Draft XI uctan uca testleri: npm test
// Gercek Firebase yerine tests/fake-firebase kullanilir; iki tarayici sekmesi birbirine karsi oynar
// ve iki ekranda skor, kadro, dizilis ve mac olaylarinin birebir ayni oldugu dogrulanir.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,join,dirname,normalize} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const ROOT=join(dirname(fileURLToPath(import.meta.url)),'..');
const WEB=join(ROOT,'web'),FAKE=join(ROOT,'tests','fake-firebase');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const FAKE_CFG="window.FIREBASE_CONFIG={apiKey:'t',authDomain:'t',databaseURL:'https://t',projectId:'t',appId:'t'};window.SITE_URL='https://football-draft-xi.test/';";

function serve(online){
  return new Promise(res=>{
    const srv=http.createServer(async(req,resp)=>{
      let path=decodeURIComponent(new URL(req.url,'http://x').pathname);if(path.endsWith('/'))path+='index.html';
      try{
        let body,file;
        if(path==='/firebase-config.js'&&online)body=FAKE_CFG;
        else if(path==='/sw.js')body='';                                   // testte service worker yok
        else if(path.startsWith('/vendor/')&&online)file=join(FAKE,path.slice(8));
        else file=join(WEB,normalize(path).replace(/^([/\\])+/,''));
        if(file&&!file.startsWith(online&&path.startsWith('/vendor/')?FAKE:WEB))throw 0;
        body=body??await readFile(file);
        resp.writeHead(200,{'content-type':TYPES[extname(path)]||'application/octet-stream'});resp.end(body);
      }catch{resp.writeHead(404);resp.end()}
    }).listen(0,()=>res(srv));
  });
}

// 2D mac: tum hareketlerin ozeti; online iki ekranda birebir ayni olmali
const SIM=`(()=>{if(!G.online||!G.result)return'-';const M=new Match2D(G.result,'A');let h=2166136261;while(M.t<M.tl.end){M.step();h=Math.imul(h^h32(M.ball.x+'|'+M.ball.y+'|'+M.P.map(p=>p.x+','+p.y).join()),16777619)}return M.tl.end+':'+(h>>>0)})()`;
const FAST="(()=>{const _nm=newMatch;newMatch=function(o){_nm(o);G.fast=true;G.aiDelay=0}})()";
// insan yerine rastgele ama gecerli tiklamalar
const STEP=`(()=>{if(document.querySelector('.ovl'))return;const k=G.ui&&G.ui.kind;const R=n=>Math.floor(Math.random()*n);
 if(G.veil){document.querySelector('[data-act=ready]').click();return}
 if(k==='pshot'||k==='pdive'||k==='rps'){const z=document.querySelectorAll('[data-act=pz]');z[R(z.length)].click();document.querySelector('[data-act=plock]').click()}
 else if(k==='formation')document.querySelector('[data-act=fm]:not([disabled])')?.click();
 else if(k==='manager')document.querySelector('[data-act=mgr]:not([disabled])')?.click();
 else if(k==='pick'){if(!document.querySelector('.rc.sel')){const b=[...document.querySelectorAll('.rc[data-act=card][aria-disabled=false]')];b[R(b.length)]?.click();return}
   (document.querySelector('.slot.tgt.good')||document.querySelector('.slot.tgt.near')||document.querySelector('.slot.tgt.bad'))?.click()}
 else if(k==='arrange'){const s=[...document.querySelectorAll('[data-act=slot]')];if(s.length>3&&Math.random()<.5){s[1].click();s[3].click()}document.querySelectorAll('[data-act=arrready]').forEach(b=>b.click())}
})()`;
const SUM=`G.result?JSON.stringify({g:[G.result.gA,G.result.gB],T:[G.result.TA.total,G.result.TB.total],w:G.result.winner,
 sq:[G.sq.A.map(c=>c.id),G.sq.B.map(c=>c.id)],lu:[G.lineup.A.map(c=>c.id),G.lineup.B.map(c=>c.id)],fm:G.fm,mg:[G.mgr.A.id,G.mgr.B.id],
 ev:G.result.events.map(e=>e.min+':'+e.scorer.id)}):null`;

let failed=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)failed++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function open(ctx,base,errs){
  const pg=await ctx.newPage();
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto(base);await pg.waitForFunction("NET.st!=='wait'",null,{timeout:20000});
  await pg.evaluate("PROFILE.welcomed=true;saveProfile();render()");
  await pg.evaluate(FAST);return pg;
}
async function play(pages,errs,until='result',max=5000){
  for(let i=0;i<max;i++){
    const st=await Promise.all(pages.map(p=>p.evaluate('G.screen')));
    if(st.every(s=>s===until)||errs.length)return st;
    await Promise.all(pages.map(p=>p.evaluate(STEP)));await sleep(25);
  }
  return 'timeout';
}
async function same(p1,p2,label){
  const [a,b]=await Promise.all([p1.evaluate(SUM),p2.evaluate(SUM)]);
  ok(a&&a===b,`${label}: iki ekran ayni (${a?JSON.parse(a).g.join('-'):'sonuc yok'})`);
  const [sa,sb]=await Promise.all([p1.evaluate(SIM),p2.evaluate(SIM)]);if(sa!=='-')ok(sa===sb,`${label}: 2D maç görüntüsü iki ekranda aynı`);
}

const browser=await chromium.launch();
try{
  // 0) telefon kurallari masaustune sizmasin
  {
    const css=(await import('node:fs')).readFileSync(new URL('../web/css/style.css',import.meta.url),'utf8').replace(/\/\*[^]*?\*\//g,'');
    let d=0,neg=false;for(const ch of css){if(ch==='{')d++;else if(ch==='}'&&--d<0)neg=true}
    ok(!neg&&d===0,'CSS parantezleri dengeli');
    const srv=await serve(false),ctx=await browser.newContext({viewport:{width:1920,height:911}}),pg=await ctx.newPage();
    await pg.goto(`http://localhost:${srv.address().port}/`);await sleep(600);
    await pg.evaluate("PROFILE.welcomed=true;PROFILE.tut=true;saveProfile();MENU.mode='bot';render();document.querySelector('[data-act=start]').click()");
    let m=null;for(let i=0;i<600&&!m;i++){await pg.evaluate(`if(!(G.ui&&G.ui.kind==='formation')){${STEP}}`);await sleep(30);
      m=await pg.evaluate("(()=>{const p=document.querySelector('.game .sqd .pitch'),c=document.querySelector('.choices.fms .mini');return p&&c?[p.offsetHeight,c.offsetHeight,document.querySelector('.game .spips')?.offsetHeight|0]:null})()")}
    ok(m&&m[0]>300&&m[1]>100&&m[2]===0,`masaüstü düzeni: sahalar ve formasyonlar görünüyor (${m})`);
    // Bundesliga'nin yalniz 3 donemi var: digerleri ciktiysa da donem zari atilabilmeli
    const dz=await pg.evaluate(`(()=>{const J=e=>XIM.findIndex(x=>x.lg==='bundesliga'&&x.era===e),a=J('00s'),b=J('10s'),c=J('20s'),S=G;
      G=Object.assign({},S,{phase:'draft',used:new Set(),lock:new Set(),seen:new Set([a,b,c]),skipRd:new Set(),backRd:new Set(),taken:[],table:[],sq:{A:[],B:[]},dice:{A:3,B:3},fast:true,round:5,j:a,feed:[]});
      for(const x of[b,c])XI[x].slice(0,2).forEach(k=>{G.used.add(k.id);G.lock.add(k.rid)});
      const r=[];r.push(diceAllowed('A','era',{}));applyDice('A','era',0);const f=G.j;r.push([b,c].includes(f),G.table.every(k=>!G.used.has(k.id)));
      applyDice('A','era',0);r.push([b,c].includes(G.j)&&G.j!==f,!diceAllowed('A','era',{}),G.seen.has(b)&&G.seen.has(c));
      G.seen.delete(b);G.j=a;G.skipRd=new Set();r.push(diceOptions().era.join()===String(b));G=S;return r})()`);
    ok(dz.every(Boolean),`dönem zarı: çıkmış döneme dönebiliyor, gelmemişe öncelik veriyor (${dz})`);
    await ctx.close();srv.close();
  }
  // 1) internetsiz/ayarsiz: bot ve ayni ekran
  {
    const srv=await serve(false),base=`http://localhost:${srv.address().port}/`;
    const ctx=await browser.newContext();const errs=[];
    console.log('Çevrimdışı modlar');
    for(const [mode,setup] of [['bot zor',"MENU.mode='bot';MENU.diff='zor'"],['aynı ekran',"MENU.mode='friend';MENU.fmode='hot'"],['turnuva (bot)',"MENU.mode='tour';MENU.tmode='bot'"]]){
      const pg=await open(ctx,base,errs);
      ok(await pg.evaluate("NET.st")==='off','online kapalı görünüyor');
      await pg.evaluate(setup+";render();document.querySelector('[data-act=start]').click()");
      const r=await play([pg],errs);ok(r[0]==='result'&&!errs.length,`${mode} maçı bitti ${errs[0]||''}`);
      if(mode.startsWith('bot')){
        const sc=await pg.evaluate("(()=>{const r=[G.result.TA,G.result.TB];return r.map(x=>[x.avg,x.chem,x.total,x.nat+x.lg+x.era])})()");
        ok(sc.every(x=>x.every(Number.isInteger)&&x[0]+x[1]===x[2]&&x[3]===x[1]&&x[0]>=60&&x[0]<=99),`takım puanı = tam sayı ortalama + kimya (${sc.map(x=>x.slice(0,3).join('/')).join(' · ')})`);
        ok(await pg.evaluate("(()=>{const f=(t,r)=>({total:t,raw:r}),w=(a,b)=>winProb(a,b);return w(f(95,1046),f(95,1041))>.5&&w(f(95,1041),f(95,1046))<.5&&w(f(95,1041),f(95,1041))===.5&&w(f(95,1052),f(95,1036))<=w(f(96,0),f(95,0))})()"),'eşit puanda küsurat küçük avantaj veriyor');
        ok(await pg.evaluate("DB.xis.length===27&&DB.xis.every(x=>x[2].length===12&&new Set(x[2].map(c=>c[1])).size===12&&x[2].every(c=>c[4]>=80&&c[4]<=99&&DB.nat[c[3]]))"),'her kadroda 12 kart, reytingler 80-99');
        ok(await pg.evaluate("(()=>{const c=(n,l,e)=>({nat:n,lg:l,era:e}),q=k=>Array.from({length:k},(_,i)=>c('BR','x'+i,'y'+i)),f=(k,cap,m)=>chemParts(q(k),cap,m).total;return[f(2),f(3),f(4),f(5),f(7),f(11),f(2,{nat:'BR'}),f(2,null,{nat:'BR',leagues:[]})].join()==='0,1,1,2,3,3,1,1'})()"),'kimya: 3/5/7 kişi +1/+2/+3, kaptan iki, direktör bir kişi');
        ok(await pg.evaluate("(()=>{const keep=G;let bad=0;for(let k=1;k<40;k++){newMatch({mode:'ai',diff:'normal',n1:'x',seed:k});G.round=3;G.phase='hidden';G.j=k%XI.length;G.taken=[];G.table=compose(avail(G.j),0,false);const o=new Set(G.table);reshuffleTable();if(G.table.length!==6||G.table.some(c=>o.has(c)))bad++}G=keep;return bad===0})()"),'masa karışınca altı kart da değişiyor');
        ok(await pg.evaluate("PROFILE.x.ach.m25===1&&PROFILE.x.day===dayKey()"),'bot maçı görevlere sayıldı');
        const tk=await pg.evaluate(`(()=>{const o=JSON.stringify(PROFILE),r=[];PROFILE.arm=null;PROFILE.x=null;r.push(!unlocked('s:classic'),!unlocked('c:gold'),unlocked('s:round')&&unlocked('p:split')&&!unlocked('p:checks'));
          const X=taskState();X.xp=35;const D=dayTasks(X.day);X.p=D.map(t=>t.n-0);X.p[0]=D[0].n-1;const f=D[0].f;D[0].f=()=>1;const g=taskMatch();D[0].f=f;r.push(X.xp>=55,unlocked('c:yellow'),g.un.includes('c:yellow'));
          mergeX({xp:130,un:['c:gold'],ach:{on10:4}});r.push(X.xp>=130,unlocked('s:classic'),unlocked('c:gold'),X.ach.on10===4);
          openProfile();const b=document.querySelector('[data-act=armlock][data-u="s:star"]');r.push(!!b);b.click();r.push(PEDIT.s!=='star');
          document.querySelector('[data-act=arm][data-u="s:classic"]').click();r.push(PEDIT.s==='classic');Object.assign(PROFILE,JSON.parse(o));saveProfile();return r})()`);
        ok(tk.every(Boolean),`görev puanı, kilit açma ve birleştirme (${tk})`);
        await pg.evaluate("G={screen:'result0'};document.getElementById('rwpop')?.remove()");
        ok((await pg.evaluate("PROFILE.stats.w+PROFILE.stats.d+PROFILE.stats.l"))===0,'bot maçı profil sayaçlarına yazılmadı');}
      await pg.close();
    }
    await ctx.close();srv.close();
  }
  // 2) online (sahte Firebase)
  {
    const srv=await serve(true),base=`http://localhost:${srv.address().port}/`;
    const ctx=await browser.newContext();const errs=[];
    console.log('Online');
    let p1=await open(ctx,base,errs),p2=await open(ctx,base,errs);
    ok(await p1.evaluate("NET.st")==='on','bağlandı');
    {
      // misafir: online kapali, giris penceresi; giris yapinca davet edildigi odaya girer
      const gc=await browser.newContext();await gc.addInitScript("if(!sessionStorage.fk){sessionStorage.fk=1;sessionStorage.fakeguest=1}");
      const g=await gc.newPage();g.on('pageerror',e=>errs.push(String(e)));await g.goto(base);await g.waitForFunction("NET.st==='guest'",null,{timeout:20000});
      ok(await g.evaluate("!!document.querySelector('.welcome [data-act=glink]')&&!!document.querySelector('.welcome [data-act=wskip]')"),'ilk açılışta Google ile giriş / girmeden devam seçenekleri');
      ok(await g.evaluate("isGuest()&&myArm().p==='plain'&&myArm().i==='UNK'&&/^unknown\\d{8}$/.test(NET.myName)&&MENU.mode==='bot'"),'misafir: sıralı ad, kilitli arma, bot modu açık');
      await g.evaluate("document.querySelector('[data-act=wskip]').click()");
      const bl=[];for(const f of["startQueue('quick')","joinFriendRoom('abcde')","joinPrivTour('abcde')","startPubTour()"])bl.push(await g.evaluate(`(()=>{MODAL=null;${f};return MODAL==='login'&&G.screen==='menu'&&!NET.lob})()`));
      ok(bl.every(Boolean),'misafir online modlara giremiyor, giriş penceresi çıkıyor');
      const bd=await g.evaluate("(()=>{MODAL=null;const r=[];for(const s of [\"MENU.mode='quick'\",\"MENU.mode='tour';MENU.tmode='pub'\",\"MENU.mode='friend';MENU.fmode='online'\"]){eval(s);render();r.push(!!document.querySelector('.mbody [data-act=glink]')&&!document.querySelector('.mbody [data-act=start]'))}return r})()");
      ok(bd.every(Boolean),'online modlarda misafire yalnızca giriş düğmesi görünüyor');
      await g.goto(base+'#oda-k7m2p');await g.reload();await g.waitForFunction("NET.st==='guest'");
      ok(await g.evaluate("MODAL==='login'&&!!document.querySelector('.welcome [data-act=glink]')"),'davet linki misafire giriş penceresi açıyor');
      await g.evaluate("document.querySelector('.welcome [data-act=glink]').click()");
      const jn=await g.waitForFunction("typeof NET!=='undefined'&&NET.st==='on'&&NET.lob&&NET.lob.code==='k7m2p'",null,{timeout:15000}).then(()=>true,()=>false);
      ok(jn,'girişten sonra davet edildiği odaya katıldı');await gc.close();
    }
    for(const p of[p1,p2])await p.evaluate("MENU.mode='quick';render();document.querySelector('[data-act=start]').click()");
    // draft ortasinda: rakibin sahadaki yerlesimi iki ekranda ayni
    for(let i=0;i<3000;i++){const r=await Promise.all([p1,p2].map(p=>p.evaluate('G.screen==="game"&&G.phase==="draft"&&G.round>=7')));if(r.every(Boolean)||errs.length)break;await Promise.all([p1,p2].map(p=>p.evaluate(STEP)));await sleep(25)}
    const lu=await Promise.all([p1,p2].map(p=>p.evaluate("JSON.stringify(['A','B'].map(t=>(G.lineup[t]||[]).map(c=>c&&c.id)))")));
    ok(lu[0]===lu[1]&&lu[0].includes('_'),'draft sırasında iki takımın yerleşimi iki ekranda aynı');
    await play([p1,p2],errs);await same(p1,p2,'hızlı maç');
    const rt=await Promise.all([p1,p2].map(p=>p.evaluate("DXNET.account.rating()")));
    ok(rt.every(x=>x.n===1)&&rt.some(x=>x.r>1000)&&rt.some(x=>x.r<1000)&&Math.abs(rt[0].r+rt[1].r-2000)<=1,`hızlı maç rank puanını değiştirdi (${rt.map(x=>x.r).join(' / ')})`);
    ok(await p1.evaluate("!!(PROFILE.games[0]&&PROFILE.games[0].vsu)"),'son maçlarda rakibin hesabı kayıtlı');
    await p1.evaluate("window._g=G;openPeerProfile(PROFILE.games[0].vsu)");await sleep(300);
    ok(await p1.evaluate("!!(PVIEW&&PVIEW.data&&typeof PVIEW.data.w==='number'&&PVIEW.data.g&&PVIEW.data.g.length===1&&!document.getElementById('pname'))"),'rakibin profili açıldı (yalnızca görüntüleme)');
    await p1.evaluate("G=window._g;PVIEW=null;render()");
    await p1.evaluate("openBoard()");await sleep(300);
    ok(await p1.evaluate("document.querySelectorAll('.board50 li').length===2&&!!document.querySelector('.board50 li.me')"),'sıralama tablosu iki oyuncuyu gösteriyor');
    await p1.evaluate("G=window._g;render();emoteMenu();document.querySelector('[data-act=emos][data-k=\"5\"]').click()");
    await p2.waitForSelector('.emob.op',{timeout:3000}).then(()=>ok(true,'tepki rakibe ulaştı'),()=>ok(false,'tepki rakibe ulaştı'));
    for(const p of[p1,p2])await p.evaluate("document.querySelector('[data-act=rematch]').click()");
    await sleep(400);await play([p1,p2],errs);await same(p1,p2,'rövanş');
    ok((await Promise.all([p1,p2].map(p=>p.evaluate("DXNET.account.rating().n")))).every(n=>n===2),'rövanş da dereceli sayıldı');
    await p1.close();await p2.close();

    p1=await open(ctx,base,errs);p2=await open(ctx,base,errs);
    await p1.evaluate("MENU.mode='friend';MENU.fmode='online';render();document.querySelector('[data-act=start]').click()");
    await p1.waitForFunction("NET.lob&&NET.lob.code");
    const code=await p1.evaluate("NET.lob.code");
    ok((await p1.evaluate("document.getElementById('lnk').value")).endsWith('#oda-'+code),'oda linki doğru');
    await p2.evaluate(`MENU.mode='friend';MENU.fmode='online';render();document.getElementById('code').value='${code.toUpperCase()}';readMenu();document.querySelector('[data-act=fjoin]').click()`);
    await play([p1,p2],errs);await same(p1,p2,'oda koduyla maç');
    await p1.evaluate("document.querySelector('[data-act=fadd]')?.click()");await sleep(200);
    ok(await p1.evaluate("NET.friends.length")===1,'arkadaş eklendi');
    await p1.close();await p2.close();

    p1=await open(ctx,base,errs);p2=await open(ctx,base,errs);
    await p1.evaluate("MENU.mode='friend';MENU.fmode='online';render()");await sleep(300);
    await p1.evaluate("document.querySelector('[data-act=invite]').click()");
    await p2.waitForSelector('[data-act=iacc]',{timeout:5000});await p2.click('[data-act=iacc]');
    await play([p1,p2],errs);await same(p1,p2,'davetle maç');
    await p1.close();await p2.close();

    p1=await open(ctx,base,errs);p2=await open(ctx,base,errs);
    for(const p of[p1,p2])await p.evaluate("MENU.mode='quick';render();document.querySelector('[data-act=start]').click()");
    for(let i=0;i<600&&!(await p1.evaluate("G.round>=5"));i++){await Promise.all([p1,p2].map(p=>p.evaluate(STEP)));await sleep(25)}
    await p2.close();
    const r=await play([p1],errs);
    ok(r[0]==='result'&&(await p1.evaluate("Object.values(G.names).some(n=>/YZ/.test(n))")),'rakip çıkınca yapay zekâ devraldı ve maç bitti');
    const p1x=p1.evaluate("DXNET.account.rating().r");await p1x;
    await p1.close();

    ok((await p1x)>1000,'rakip çıkınca dereceli galibiyet kalana yazıldı');
    // yeniden baglanma: mac ortasinda sayfa yenilenir, kaldigi yerden ayni mac surer (iki kez, iki taraf)
    p1=await open(ctx,base,errs);p2=await open(ctx,base,errs);
    for(const p of[p1,p2])await p.addInitScript(`document.addEventListener('DOMContentLoaded',()=>{(0,eval)(${JSON.stringify(FAST)})})`);
    for(const p of[p1,p2])await p.evaluate("MENU.mode='quick';render();document.querySelector('[data-act=start]').click()");
    for(const [k,who] of [[4,()=>p2],[8,()=>p1]]){
      for(let i=0;i<1200&&!(await p1.evaluate("G.round>="+k));i++){await Promise.all([p1,p2].map(p=>p.evaluate(STEP)));await sleep(25)}
      const pg=who(),had=await pg.evaluate("JSON.stringify([G.sq.A.length+G.sq.B.length,NET.myIn.length])");
      await pg.reload();let back=false;for(let i=0;i<200&&!back;i++){await sleep(50);back=await pg.evaluate("typeof G!=='undefined'&&G.screen==='game'&&!G.replay&&G.online")}
      const now=await pg.evaluate("JSON.stringify([G.sq?G.sq.A.length+G.sq.B.length:-1,NET.myIn.length])");
      ok(back&&JSON.parse(now)[1]>=JSON.parse(had)[1]&&JSON.parse(now)[0]>=JSON.parse(had)[0],`sayfa yenilenince maça dönüldü (${k}. tur: ${had} → ${now})`);
    }
    await play([p1,p2],errs);await same(p1,p2,'yeniden bağlanılan maç');
    ok((await Promise.all([p1,p2].map(p=>p.evaluate("Object.values(G.names).some(n=>/YZ/.test(n))+'|'+DXNET.account.rating().n")))).every(x=>x==='false|1'),'yeniden bağlanınca bot devreye girmedi, rank bir kez sayıldı');
    await p1.close();await p2.close();

    // ozel turnuva: 2 kisi + 6 bot, sonuna kadar
    p1=await open(ctx,base,errs);p2=await open(ctx,base,errs);
    await p1.evaluate("MENU.mode='tour';MENU.tmode='priv';render();document.querySelector('[data-act=start]').click()");
    await sleep(500);const tc=await p1.evaluate("NET.lob&&NET.lob.code");
    await p2.evaluate(`MENU.mode='tour';MENU.tmode='priv';MENU.code='${tc}';render();document.querySelector('[data-act=tjoin]').click()`);
    for(let i=0;i<100&&(await p1.evaluate("privMembers().length"))<2;i++)await sleep(100);
    await p1.evaluate("document.querySelector('[data-act=tstart]').click()");
    for(let i=0;i<100&&!(await p2.evaluate("isOnlineTour()"));i++)await sleep(100);
    const ids=await Promise.all([p1,p2].map(p=>p.evaluate("TOUR&&TOUR.id+'|'+TOUR.slots.map(m=>m.bot?'b':m.peer).join(',')")));
    ok(ids[0]&&ids[0]===ids[1],'özel turnuva iki ekranda aynı ağaçla başladı');
    const tdone=async ps=>{for(let i=0;i<20000;i++){
      const st=await Promise.all(ps.map(p=>p.evaluate("[G.screen,!!(TOUR&&TOUR.over),!!TOUR]")));
      if(st.every(x=>x[1]&&x[0]==='result')||errs.length)return true;
      await Promise.all(ps.map((p,k)=>st[k][0]==='result'&&st[k][2]&&!st[k][1]?p.evaluate("document.querySelector('[data-act=next]')&&document.querySelector('[data-act=next]').click()"):st[k][1]&&st[k][0]==='result'?null:p.evaluate(STEP)));
      await sleep(25)}return false};
    ok(await tdone([p1,p2]),'özel turnuva iki oyuncu için de bitti');
    const fin=await Promise.all([p1,p2].map(p=>p.evaluate("JSON.stringify([PROFILE.games[0]&&PROFILE.games[0].k,PROFILE.tp])")));
    ok(fin.every(x=>x===JSON.stringify(['tour',1])),'turnuva profile tek satır olarak yazıldı');
    await p1.close();await p2.close();

    // herkese acik: 4 kisi dolunca ayni turnuva baslar
    const P=[];for(let k=0;k<4;k++)P.push(await open(ctx,base,errs));
    for(const p of P)await p.evaluate("MENU.mode='tour';MENU.tmode='pub';render();document.querySelector('[data-act=start]').click()");
    for(let i=0;i<150;i++){const r=await Promise.all(P.map(p=>p.evaluate("isOnlineTour()")));if(r.every(Boolean))break;await sleep(100)}
    const pid=await Promise.all(P.map(p=>p.evaluate("TOUR&&TOUR.kind==='pub'?TOUR.id+'|'+TOUR.slots.map(m=>m.peer).join(','):null")));
    ok(pid[0]&&pid.every(x=>x===pid[0]),'herkese açık turnuva 4 kişiyle herkeste aynı başladı');
    for(let i=0;i<300;i++){const r=await Promise.all(P.map(p=>p.evaluate("G.screen==='game'&&G.online")));if(r.every(Boolean))break;await sleep(100)}
    ok((await Promise.all(P.map(p=>p.evaluate("G.screen==='game'&&G.online")))).every(Boolean),'yarı finalde iki online maç başladı');
    ok((await P[0].evaluate('TOUR.stage'))===1,'turnuva yarı finalden başladı');
    ok((await Promise.all(P.map(p=>p.evaluate("DXNET.account.rating().n")))).every(n=>n>=1),'dereceli turnuva başlangıcında puan yazıldı');
    ok(await tdone(P),'herkese açık turnuva finale kadar oynandı');
    const fr=await Promise.all(P.map(p=>p.evaluate("[TOUR.res[2]==='won',DXNET.account.rating().r]")));
    ok(fr.filter(x=>x[0]).length===1&&fr.every(x=>x[0]?x[1]>1060:x[1]<1000),`tek şampiyon, puanlar doğru (${fr.map(x=>x[1]).join(' / ')})`);
    for(const p of P)await p.close();
    ok(!errs.length,'sayfa hatası yok '+(errs[0]||''));
    await ctx.close();srv.close();
  }
}finally{await browser.close()}
console.log(failed?`\n${failed} test başarısız`:'\nTüm testler geçti');
process.exit(failed?1:0);
