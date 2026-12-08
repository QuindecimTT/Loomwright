import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c1"]');await pg.wait_for_timeout(400)
        await pg.screenshot(path='g_on.png')
        await pg.evaluate("ST.blur=false;applyPerf()");await pg.wait_for_timeout(300);await pg.screenshot(path='g_off.png')
        # source toggle bug
        await pg.evaluate("ST.blur=true;applyPerf()")
        await pg.click('[data-chron-edit]');await pg.wait_for_timeout(400)
        n0=await pg.evaluate("get('c1').story.length")
        await pg.click('.cet [data-c="src"]');await pg.wait_for_timeout(300)
        vis=await pg.evaluate("[getComputedStyle(document.querySelector('.cee')).display,getComputedStyle(document.querySelector('.ces')).display]")
        await pg.click('.cet [data-c="src"]');await pg.wait_for_timeout(400)
        vis2=await pg.evaluate("[getComputedStyle(document.querySelector('.cee')).display,getComputedStyle(document.querySelector('.ces')).display,document.querySelector('.cee').textContent.length,get('c1').story.length]")
        print('src on',vis,'src off',vis2,'len before',n0)
        # settings toggle zoom
        await pg.evaluate("setView('settings')");await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelector('#setpage .sec:last-child').scrollIntoView()");await pg.wait_for_timeout(200)
        el=pg.locator('input.sw').nth(4);bb=await el.bounding_box();print(bb)
        await pg.screenshot(path='g_sw.png',clip={'x':bb['x']-300,'y':bb['y']-40,'width':360,'height':100})
        print(errs)
        await b.close()
asyncio.run(main())
