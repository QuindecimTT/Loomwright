import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c2"]');await pg.click('.chinv');await pg.wait_for_timeout(400)
        ed=pg.locator('.cee');await ed.click()
        async def md():
            await pg.wait_for_timeout(450);return await pg.evaluate("get(S.sel).story||''")
        async def btn(c): await pg.click(f'.cet [data-c="{c}"]')
        async def popv(v): await pg.click(f'.cpop [data-v="{v}"]')
        res={}
        async def line(t):
            await pg.keyboard.type(t);await pg.keyboard.press('Shift+Home')
        # bold/italic/underline/strike via toolbar
        await line('alpha');await btn('bold');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('beta');await btn('italic');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('gamma');await btn('underline');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('delta');await btn('strike');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('epsilon');await btn('color');await popv('#ef5b5b');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('zeta');await btn('hilite');await popv('#ffe58a');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('eta');await btn('size');await pg.click('.cpop .pop-i >> nth=-1');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('theta');await btn('code');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await line('iota');await btn('block');await popv('h2');await pg.keyboard.press('End');await pg.keyboard.press('Enter');await btn('clear')
        await pg.keyboard.type('para');await btn('center');await pg.keyboard.press('Enter')
        await btn('left')
        await btn('ul');await pg.keyboard.type('x1');await pg.keyboard.press('Enter');await pg.keyboard.press('Tab');await pg.keyboard.type('nested');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await btn('task');await pg.keyboard.type('t1');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await btn('callout');await popv('warning');await pg.keyboard.type('careful');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await btn('table');await pg.hover('.tgrid i[data-r="3"][data-k="3"]');await pg.click('.tgrid i[data-r="3"][data-k="3"]')
        await pg.keyboard.type('H1');await pg.keyboard.press('Tab');await pg.keyboard.type('H2');await pg.keyboard.press('Tab');await pg.keyboard.type('H3');await pg.keyboard.press('Tab');await pg.keyboard.type('a');await pg.keyboard.press('Tab');await pg.keyboard.type('b')
        await btn('rowa');await btn('cola');print(await pg.evaluate("document.querySelector('.cee').innerHTML"))
        print(await md())
        print('errors',errs)
        await pg.screenshot(path='c_tb.png')
        await b.close()
asyncio.run(main())
