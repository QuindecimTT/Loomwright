import asyncio,sys
from playwright.async_api import async_playwright
themes=sys.argv[1:] or ['leather','ember','glade','inkwell','neon','starforged']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c1"]')
        for t in themes:
            await pg.evaluate(f"setTheme('{t}')");await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'th_{t}.png')
        print(errs)
        await b.close()
asyncio.run(main())
