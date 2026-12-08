import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':1440,'height':1000})).new_page()
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(500)
        await pg.evaluate("setTheme('leather')");await pg.wait_for_timeout(300)
        r=await pg.evaluate("""()=>{const e=document.querySelector('.side'),c=getComputedStyle(e);return [c.backgroundImage.replace(/url\\([^)]*\\)/g,'URL').slice(0,300),c.backgroundBlendMode,c.backgroundSize,c.opacity,c.filter]}""")
        print(r);await b.close()
asyncio.run(main())
