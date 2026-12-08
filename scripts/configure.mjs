#!/usr/bin/env node
// Firebase bilgilerini, site adresini ve iletisim e-postasini projeye tek seferde yazar.
//   node scripts/configure.mjs --config firebase-snippet.txt --site https://football-draft-xi.web.app/ --email sen@ornek.com
// --config: Firebase konsolundan kopyaladigin firebaseConfig bloğunu (JS ya da JSON) iceren dosya.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const args=Object.fromEntries(process.argv.slice(2).reduce((a,x,i,arr)=>(x.startsWith('--')&&a.push([x.slice(2),arr[i+1]]),a),[]));
const die=m=>{console.error('Hata: '+m);process.exit(1)};
const p=f=>join(root,f);
let changed=[];
if(args.config){
  const raw=readFileSync(args.config,'utf8');
  const cfg={};for(const m of raw.matchAll(/["']?(\w+)["']?\s*:\s*["']([^"']*)["']/g))cfg[m[1]]=m[2];
  for(const k of['apiKey','authDomain','projectId','appId'])if(!cfg[k])die(`config içinde ${k} bulunamadı`);
  if(!cfg.databaseURL)die('config içinde databaseURL yok — Realtime Database sayfasındaki adresi "databaseURL: \\"https://...\\"" olarak dosyaya ekle');
  const keep=['apiKey','authDomain','databaseURL','projectId','storageBucket','messagingSenderId','appId'];
  const site=args.site||`https://${cfg.projectId}.web.app/`;
  writeFileSync(p('web/firebase-config.js'),`// scripts/configure.mjs tarafindan yazildi\nwindow.FIREBASE_CONFIG = ${JSON.stringify(Object.fromEntries(keep.filter(k=>cfg[k]).map(k=>[k,cfg[k]])),null,2)};\nwindow.SITE_URL = ${JSON.stringify(site.endsWith('/')?site:site+'/')};\n`);
  writeFileSync(p('.firebaserc'),JSON.stringify({projects:{default:cfg.projectId}},null,2)+'\n');
  changed.push('web/firebase-config.js','.firebaserc');
  args.site=site;
}
if(args.site){
  const site=args.site.endsWith('/')?args.site:args.site+'/';
  let h=readFileSync(p('web/index.html'),'utf8');
  h=h.replace(/(<meta property="og:image" content=")[^"]*og\.png(">)/,`$1${site}og.png$2`);
  writeFileSync(p('web/index.html'),h);
  if(!args.config){let c=readFileSync(p('web/firebase-config.js'),'utf8');c=c.replace(/window\.SITE_URL\s*=\s*"[^"]*"/,`window.SITE_URL = ${JSON.stringify(site)}`);writeFileSync(p('web/firebase-config.js'),c);changed.push('web/firebase-config.js')}
  changed.push('web/index.html');
}
if(args.appcheck){
  // Fraud Defense (reCAPTCHA Enterprise) site anahtari, Firebase App Check icin
  if(!/^[\w-]{20,60}$/.test(args.appcheck))die('geçersiz App Check site anahtarı');
  let c=readFileSync(p('web/firebase-config.js'),'utf8');
  const m=c.match(/window\.FIREBASE_CONFIG\s*=\s*(\{[\s\S]*?\});/);if(!m)die('firebase-config.js okunamadı');
  const o=JSON.parse(m[1]);o.appCheckSiteKey=args.appcheck;
  c=c.replace(m[0],`window.FIREBASE_CONFIG = ${JSON.stringify(o,null,2)};`);writeFileSync(p('web/firebase-config.js'),c);changed.push('web/firebase-config.js (App Check)');
}
if(args.email){
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(args.email))die('geçersiz e-posta');
  let h=readFileSync(p('web/privacy.html'),'utf8');
  h=h.replace(/mailto:[^"]*"/g,`mailto:${args.email}"`).replace(/(<a href="mailto:[^"]*">)[^<]*(<\/a>)/g,`$1${args.email}$2`);
  writeFileSync(p('web/privacy.html'),h);changed.push('web/privacy.html');
}
if(!changed.length)die('kullanım: node scripts/configure.mjs --config dosya --site https://... --email adres');
console.log('Güncellendi:',[...new Set(changed)].join(', '));
