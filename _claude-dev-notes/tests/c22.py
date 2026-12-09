import asyncio
from playwright.async_api import async_playwright
ok=True
def chk(n,c):
    global ok;print('PASS' if c else 'FAIL',n);ok=ok and bool(c)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000},color_scheme='dark')).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.evaluate("W.worlds.push({id:'wt',name:'Test',entries:seed()});switchWorld('wt')");await pg.wait_for_timeout(300)
        await pg.click('.tabs button[data-v="codex"]')
        # orb centering for every type
        await pg.evaluate("S.tk='power';setView('type')");await pg.wait_for_timeout(500)
        for k in ['race','character','location','item','faction','power']:
            await pg.evaluate(f"S.tk='{k}';renderType(true)");await pg.wait_for_timeout(300)
            d=await pg.evaluate("""(()=>{const o=document.querySelector('.tpo').getBoundingClientRect(),s=document.querySelector('.tpo .ic').getBoundingClientRect();return[(s.left+s.width/2)-(o.left+o.width/2),(s.top+s.height/2)-(o.top+o.height/2)]})()""")
            chk(f'{k} orb icon centered {d[0]:.1f},{d[1]:.1f}',abs(d[0])<1.5 and abs(d[1])<1.5)
        await pg.screenshot(path='c22_hero_empty.png')
        chk('empty shows Add a description',await pg.locator('.tpda').count()==1)
        await pg.click('.tpda');await pg.fill('#tpdt','Magic anyone can learn, but it always costs something.');await pg.click('[data-tdsave]');await pg.wait_for_timeout(300)
        chk('description shown',(await pg.inner_text('.tpd')).startswith('Magic anyone'))
        await pg.screenshot(path='c22_hero_desc.png')
        await pg.click('.tpd');chk('click edits',await pg.locator('#tpdt').count()==1);await pg.click('[data-tdcancel]')
        chk('cancel keeps text',await pg.locator('.tpd').count()==1)
        # shows on Loom card
        await pg.evaluate("setView('loom')");await pg.wait_for_timeout(500)
        chk('Loom card shows it',await pg.locator('.lmtd').count()==1)
        await pg.screenshot(path='c22_loom.png')
        # editor textarea for built-in + clear
        await pg.evaluate("S.tk='power';setView('type')");await pg.wait_for_timeout(300)
        await pg.click('[data-tvedit]');await pg.wait_for_timeout(300)
        chk('editor has prefilled description',(await pg.input_value('#te-d')).startswith('Magic'))
        await pg.screenshot(path='c22_editor.png')
        await pg.fill('#te-d','');await pg.click('[data-tesave]');await pg.wait_for_timeout(400)
        chk('cleared description removed',await pg.evaluate("!(world().tdesc||{}).power"))
        # new custom type with description
        await pg.evaluate("setView('codex')");await pg.click('[data-newtype]');await pg.click('.arb[data-arch="place"]');await pg.fill('#te-l','Planets');await pg.fill('#te-d','Worlds that hang in the dark.');await pg.click('[data-tesave]');await pg.wait_for_timeout(500)
        chk('new type shows description on its page',(await pg.inner_text('.tpd')).startswith('Worlds that'))
        await pg.screenshot(path='c22_planets.png')
        # persists + player mode read-only
        await pg.reload();await pg.wait_for_timeout(600)
        chk('persists',await pg.evaluate("Object.values(world().tdesc||{}).includes('Worlds that hang in the dark.')"))
        # delete type removes description
        id=await pg.evaluate("Object.keys(world().tdesc)[0]")
        await pg.evaluate(f"delType('{id}')");await pg.wait_for_timeout(300)
        chk('deleting type removes description',await pg.evaluate("Object.keys(world().tdesc||{}).length===0"))
        chk('no errors',not errs);print('errs',errs);print('ALL OK' if ok else 'SOME FAILED')
        await b.close()
asyncio.run(main())
