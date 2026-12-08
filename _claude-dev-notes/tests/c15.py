import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.evaluate("setTheme('leather')");await pg.click('.item[data-id="c1"]');await pg.wait_for_timeout(500)
        await pg.screenshot(path='lv_codex.png')
        await pg.click('[data-chron-edit]');await pg.wait_for_timeout(500);await pg.evaluate("document.querySelector('.ce').scrollIntoView({block:'start'})");await pg.wait_for_timeout(300);await pg.screenshot(path='lv_edit.png')
        await pg.evaluate("setView('settings')");await pg.wait_for_timeout(500)
        await pg.evaluate("document.querySelector('.tcs:last-of-type').scrollIntoView({block:'center'})");await pg.wait_for_timeout(300);await pg.screenshot(path='lv_set.png')
        for v in ['map','timeline','trees']:
            await pg.evaluate(f"setView('{v}')");await pg.wait_for_timeout(900);await pg.screenshot(path=f'lv_{v}.png')
        print(errs);await b.close()
asyncio.run(main())
