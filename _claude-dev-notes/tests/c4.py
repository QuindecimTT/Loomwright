import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':1440,'height':1000});pg=await ctx.new_page()
        pg.on('console',lambda m:print('C',m.text))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c2"]');await pg.click('.chinv');await pg.wait_for_timeout(400)
        await pg.locator('.cee').click()
        await pg.evaluate("""()=>{const o=document.execCommand.bind(document);document.execCommand=(...a)=>{const r=o(...a);console.log('ex',JSON.stringify(a),r,document.querySelector('.cee').innerHTML);return r}}""")
        await pg.keyboard.type('# ');print(await pg.evaluate("document.querySelector('.cee').innerHTML"));print(await pg.evaluate('(()=>{const s=getSelection();return [s.anchorNode&&s.anchorNode.nodeName,s.anchorOffset,document.activeElement.className]})()'))
        await b.close()
asyncio.run(main())
