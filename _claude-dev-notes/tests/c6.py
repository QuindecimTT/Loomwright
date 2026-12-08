import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000})).new_page()
        pg.on('console',lambda m:print('C',m.text));pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c2"]');await pg.click('.chinv');await pg.wait_for_timeout(400)
        await pg.locator('.cee').click()
        h=lambda:pg.evaluate("document.querySelector('.cee').innerHTML")
        await pg.keyboard.type('Met [[Lyra');print(await h())
        print(await pg.evaluate("JSON.stringify([CH.ac.on,CH.ac.start,CH.ac.end,CH.ac.i,CH.ac.items.length,CH.ac.node&&CH.ac.node.nodeValue])"))
        print(await pg.evaluate("""(()=>{const a=CH.ac,it=a.items[0],n=a.node;const out=[];const r=document.createRange();r.setStart(n,a.start);r.setEnd(n,a.end);const s=getSelection();s.removeAllRanges();s.addRange(r);out.push(String(s),CH.ed===document.querySelector('.cee'),CH.ed.contains(s.anchorNode));acHide();chInsert(chWikiHtml(it.x.name,''));out.push(document.querySelector('.cee').innerHTML);return out})()"""));await b.close();return
        await pg.keyboard.press('Enter');print(await h())
        await pg.keyboard.type(' at dawn.');print(await h())
        await b.close()
asyncio.run(main())
