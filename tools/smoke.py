# ブラウザで全タブを開いてエラーがないか確認: python3 tools/smoke.py
import os,sys
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
exe='/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
    pg=b.new_page(viewport={'width':390,'height':844}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.join(R,'index.html'))
    for mode in ['single','double']:
        pg.click(f'button[data-mode={mode}]')
        for t in ['match','team','cmp','edit','help']: pg.click(f'button[data-tab={t}]')
        pg.click('button[data-tab=cmp]')
        for a in ['cmp','weak','speed']: pg.click(f'button[data-act=ana][data-v={a}]')
        pg.click('button[data-tab=match]'); pg.click('button[data-act=set][data-i="0"]')
    b.close()
print('ERRORS:',errs) if errs else print('OK: 画面エラーなし'); sys.exit(1 if errs else 0)
