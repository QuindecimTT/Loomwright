import asyncio,base64
from playwright.async_api import async_playwright
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.evaluate("async b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);await IDB.put('imgORPHAN1',new Blob([u],{type:'image/png'}));await IDB.put('imgORPHAN2',new Blob([u],{type:'image/png'}));await IDB.put('imgKEEP',new Blob([u],{type:'image/png'}));get('c1').story+='\\n\\n![k](lwimg:imgKEEP)\\n';save()}",base64.b64encode(PNG).decode())
        await pg.evaluate("setView('settings')");await pg.wait_for_timeout(400)
        await pg.evaluate("document.querySelector('#setpage .sec:last-child').scrollIntoView()");await pg.wait_for_timeout(300)
        await pg.screenshot(path='c_set.png')
        await pg.click('#clrcache');await pg.wait_for_timeout(300);print('toast:',await pg.evaluate("document.body.innerText.includes('Cache cleared')"))
        await pg.click('#tidyimg');await pg.wait_for_timeout(600)
        print('dialog:',(await pg.inner_text('#mbox'))[:160].replace('\n',' | '))
        await pg.click('[data-tidyok]');await pg.wait_for_timeout(600)
        print('keys left:',await pg.evaluate("IDB.keys()"))
        # toggles
        for k in ['calm','blur','lowgfx']:
            await pg.click(f'input[data-pref="{k}"]')
        print('classes:',await pg.evaluate("document.documentElement.className"),await pg.evaluate("[ST.calm,ST.blur,ST.lowgfx,RM]"))
        await pg.click('[data-hist="5"]');await pg.wait_for_timeout(200);print('hist',await pg.evaluate("ST.hist"))
        await pg.screenshot(path='c_set2.png')
        # go to atlas + multiverse with lowgfx & calm
        for v in ['map','multi','codex']:
            await pg.evaluate(f"setView('{v}')");await pg.wait_for_timeout(500)
        print('errs',errs)
        await b.close()
asyncio.run(main())
