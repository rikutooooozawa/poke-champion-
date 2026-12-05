# data/usage_raw.txt（ポケモンDBの採用率）→ src/usage.js
import os,re,json,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALIAS={'イダイトウ(オス)':'イダイトウ♂','イダイトウ(メス)':'イダイトウ♀','イエッサン(オス)':'イエッサン♂','イエッサン(メス)':'イエッサン♀',
 'ゲッコウガ:きずな':'ゲッコウガ(きずなへんげ)','フラエッテ:永遠':'フラエッテ','ケンタロス:炎':'パルデア火ケンタロス','ケンタロス:水':'パルデア水ケンタロス','ケンタロス:格':'パルデアケンタロス',
 'シャリタツ(そった)':'シャリタツ','シャリタツ(たれた)':'シャリタツ','シャリタツ(のびた)':'シャリタツ'}
REG={'アローラ':'アローラ','ガラル':'ガラル','ヒスイ':'ヒスイ'}
def name(n):
    n=unicodedata.normalize('NFKC',n).replace(' ','')
    if n in ALIAS: return ALIAS[n]
    m=re.match(r'(.+)\((アローラ|ガラル|ヒスイ)\)$',n)
    if m: return m.group(2)+m.group(1)
    return n
def kv(s):
    out=[]
    for x in s.split(','):
        if '=' not in x: continue
        k,v=x.rsplit('=',1)
        k=unicodedata.normalize('NFKC',k).strip()
        try: out.append([k,float(v)])
        except: pass
    return out
U={'single':{},'double':{}}
for line in open(os.path.join(R,'data','usage_raw.txt'),encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    p=line.split('|'); mode='single' if p[0]=='S' else 'double'; nm=name(p[1]); d={}
    for f in p[2:]:
        if ':' not in f: continue
        k,v=f.split(':',1); d[k.lower()]=kv(v)
    U[mode][nm]=d
meta=json.load(open(os.path.join(R,'data','usage_meta.json'),encoding='utf-8'))
open(os.path.join(R,'src','usage.js'),'w',encoding='utf-8').write('// 自動生成（tools/usage.py）。直接編集しない\nconst USAGE='+json.dumps(U,ensure_ascii=False,separators=(',',':'))+';\nconst USAGE_META='+json.dumps(meta,ensure_ascii=False)+';\n')
print('usage:',len(U['single']),'single /',len(U['double']),'double')
