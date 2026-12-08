import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for name,cs,vw in [('dark','dark',1440),('light','light',1440),('narrow','dark',620)]:
            pg=await (await b.new_context(viewport={'width':vw,'height':1000},color_scheme=cs)).new_page()
            errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(500)
            if name=='light': await pg.evaluate("document.documentElement.dataset.theme='light'")
            await pg.click('.tabs button[data-v="codex"]')
            if vw>900: await pg.click('.item[data-id="c1"]')
            await pg.wait_for_timeout(300)
            await pg.click('[data-chron-edit]');await pg.wait_for_timeout(500)
            await pg.evaluate("window.scrollTo(0,0);document.querySelector('.ce').scrollIntoView({block:'start'})");await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'c_ed_{name}.png');print(name,errs)
        await b.close()
asyncio.run(main())
