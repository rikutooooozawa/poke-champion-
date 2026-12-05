import subprocess,sys
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if os.path.exists(os.path.join(R,'data','usage_raw.txt')): subprocess.run([sys.executable,os.path.join(R,'tools','usage.py')],check=True)
S=os.path.join(R,'src')
css=open(os.path.join(S,'style.css')).read(); eng=open(os.path.join(S,'data.js')).read()+'\n'+open(os.path.join(S,'engine.js')).read()+'\n'+(open(os.path.join(S,'usage.js')).read() if os.path.exists(os.path.join(S,'usage.js')) else 'const USAGE={single:{},double:{}};const USAGE_META={};'); ui=open(os.path.join(S,'ui.js')).read()
html=f'''<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ポケチャン ダメ計＆対面ナビ</title><style>{css}</style></head>
<body><header><h1><span>ポケチャン ダメ計＆対面ナビ</span><span class="mode"><button data-mode="single">シングル</button><button data-mode="double">ダブル</button></span></h1>
<nav class="tabs"><button data-tab="match">対面</button><button data-tab="team">選出</button><button data-tab="cmp">分析</button><button data-tab="edit">編集</button><button data-tab="help">説明</button></nav></header>
<main id="view"></main>
<script>{eng}
{ui}</script></body></html>'''
open(os.path.join(R,'index.html'),'w').write(html)
