import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark');pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c2"]');await pg.wait_for_timeout(300)   # Torvald, no story
        print('invite visible',await pg.locator('.chinv').count())
        await pg.click('.chinv');await pg.wait_for_timeout(500)
        ed=pg.locator('.cee');await ed.click()
        async def md(): 
            await pg.wait_for_timeout(500);return await pg.evaluate("get(S.sel).story||''")
        # markdown shortcuts
        await pg.keyboard.type('# Forgefather');await pg.keyboard.press('Enter')
        await pg.keyboard.type('He is **strong** and *quiet* and ~~lazy~~ with `code` and ==marked==.');await pg.keyboard.press('Enter')
        await pg.keyboard.type('- first');await pg.keyboard.press('Enter');await pg.keyboard.type('second');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await pg.keyboard.type('1. one');await pg.keyboard.press('Enter');await pg.keyboard.type('two');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await pg.keyboard.type('> a quote');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await pg.keyboard.type('[] todo item');await pg.keyboard.press('Enter');await pg.keyboard.type('another');await pg.keyboard.press('Enter');await pg.keyboard.press('Enter')
        await pg.keyboard.type('--- ');await pg.keyboard.press('Enter')
        await pg.keyboard.type('Met [[Lyra');await pg.wait_for_timeout(200)
        print('ac visible',await pg.is_visible('#cac'),await pg.inner_text('#cac'))
        await pg.keyboard.press('Enter');await pg.keyboard.type(' at dawn.')
        print('---MD---');print(await md())
        print('errors',errs)
        await pg.screenshot(path='c_typed.png')
        await b.close()
asyncio.run(main())
