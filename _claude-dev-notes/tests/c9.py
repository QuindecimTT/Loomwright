import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append('PE '+str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.item[data-id="c1"]');await pg.wait_for_timeout(300)
        # read mode: GM callout visible for GM
        print('gm callout in read:',await pg.locator('#s-chron .co-gm').count())
        # task toggle
        await pg.locator('#s-chron input[type=checkbox]').nth(1).click();await pg.wait_for_timeout(500)
        print('story has [x] x2:',(await pg.evaluate("get('c1').story")).count('[x]'))
        # wikilink click in read mode
        await pg.locator('#s-chron a.mn >> text=Moonglass Blade').first.click();await pg.wait_for_timeout(400)
        print('navigated to:',await pg.evaluate("get(S.sel).name"))
        await pg.click('.item[data-id="c1"]');await pg.wait_for_timeout(300)
        # player view
        await pg.click('text=Player view');await pg.wait_for_timeout(400)
        print('player: gm callouts',await pg.locator('#s-chron .co-gm').count(),'| text has secret:',await pg.evaluate("document.querySelector('#s-chron').innerText.includes('thinning is caused')"))
        print('player: edit btn',await pg.locator('[data-chron-edit]').count())
        await pg.screenshot(path='c_player.png')
        # search finds story text? (Ctrl+K)
        await pg.click('text=Player view') if await pg.locator('text=GM view').count()==0 else await pg.click('text=GM view');await pg.wait_for_timeout(300)
        print('errs',errs)
        await b.close()
asyncio.run(main())
