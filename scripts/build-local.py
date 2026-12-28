#!/usr/bin/env python3
"""Tek dosyalik yerel surum: web/ klasorunu internetsiz calisan tek bir HTML'e paketler.
Online modlar kapali; ayni ekranda arkadasla ve botlara karsi oynanir.
Kullanim: python3 scripts/build-local.py [cikti.html]"""
import base64,re,os,sys,json
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web')
out=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'football-draft-xi.html')
os.chdir(ROOT)
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
fc=re.sub(r"url\(\./([^)]+\.woff2)\)",lambda m:f"url(data:font/woff2;base64,{b64('fonts/'+m.group(1))})",open('fonts/fonts.css').read())
css=open('css/style.css').read()
sounds={f[:-4]:'data:audio/ogg;base64,'+b64('sounds/'+f) for f in sorted(os.listdir('sounds')) if f.endswith('.ogg')}
sounds['music']='data:audio/mpeg;base64,'+b64('sounds/music.mp3')
flags={f[:-4]:'data:image/svg+xml;base64,'+b64('flags/'+f) for f in sorted(os.listdir('flags')) if f.endswith('.svg')}
js=[]
for f in ['diag','data','profile','i18n','tasks','audio','game','match2d','ui','tour','live','tutorial','main']:
    s=open(f'js/{f}.js').read()
    if f=='game':
        a='const flag=iso=>iso?`<img class="flag" src="flags/${String(iso).toLowerCase()}.svg" alt="" decoding="async">`:\'\';'
        assert a in s,'flag() bulunamadi'
        s=s.replace(a,'const flag=iso=>{const u=iso&&FLAG_DATA[String(iso).toLowerCase()];return u?`<img class="flag" src="${u}" alt="">`:\'\'};')
        a="let MENU={mode:'quick',diff:'normal',tmode:'pub',fmode:'online'"
        assert a in s,'MENU bulunamadi'
        s=s.replace(a,"let MENU={mode:'friend',diff:'normal',tmode:'bot',fmode:'hot'")
    js.append(f'/* ---- {f}.js ---- */\n'+s.replace('</script','<\\/script'))
ico='data:image/png;base64,'+b64('icons/icon-192.png')
html=f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f3ead7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141b31" media="(prefers-color-scheme: dark)">
<title>Football Draft XI</title>
<link rel="icon" href="{ico}">
<script>window.FIREBASE_CONFIG=null;window.DXNET_READY=Promise.resolve(null);</script>
<style>
{fc}
{css}
</style>
</head>
<body>
<div class="rotate" id="rotate" role="dialog" aria-label="Football Draft XI"></div>
<div class="wrap" id="app"></div>
<script>
const FLAG_DATA={json.dumps(flags)};
window.SOUND_DATA={json.dumps(sounds)};
{chr(10).join(js)}
</script>
</body>
</html>
'''
open(out,'w').write(html);print(out,len(html)//1024,'KB')
