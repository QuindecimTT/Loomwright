import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark');pg=await ctx.new_page()
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c2"]');await pg.click('.chinv');await pg.wait_for_timeout(400)
        await pg.locator('.cee').click()
        h=lambda:pg.evaluate("document.querySelector('.cee').innerHTML")
        print('init',await h())
        await pg.keyboard.type('# ');print('after #',await h())
        await pg.keyboard.type('Title');await pg.keyboard.press('Enter');print('after enter',await h())
        await pg.keyboard.type('a **bold**');print(await h())
        await pg.keyboard.type(' and more');print(await h())
        await b.close()
asyncio.run(main())
