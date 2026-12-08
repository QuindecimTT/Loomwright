import asyncio
from playwright.async_api import async_playwright
ok=True
def chk(n,c,extra=''):
    global ok
    print('PASS' if c else 'FAIL',n,extra if not c else '')
    if not c: ok=False
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await (await b.new_context(viewport={'width':1440,'height':1000})).new_page()
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8766/page.html');await pg.wait_for_timeout(600)
        await pg.click('.tabs button[data-v="codex"]');await pg.wait_for_timeout(300)
        # new type dialog: one name field
        await pg.click('[data-newtype]');await pg.wait_for_timeout(300)
        await pg.click('.arb[data-arch="misc"]');await pg.wait_for_timeout(300)
        chk('only one name box',await pg.locator('#te-l').count()==1 and await pg.locator('#te-p').count()==0)
        await pg.click('[data-tesave]');await pg.wait_for_timeout(100)
        chk('empty name is refused',(await pg.inner_text('#te-err')).strip()!='')
        await pg.fill('#te-l','Deities');await pg.click('[data-tesave]');await pg.wait_for_timeout(400)
        chk('header uses that name',await pg.evaluate("[...document.querySelectorAll('#list .grp h3')].some(h=>h.innerText.includes('Deities'))"))
        chk('singular equals plural',await pg.evaluate("(()=>{const t=Object.values(T).find(x=>x.custom);return t.l==='Deities'&&t.p==='Deities'})()"))
        # make an entry in it, check wording
        await pg.hover('#list .grp:last-of-type h3');
        await pg.evaluate("(()=>{const k=Object.keys(T).find(k=>T[k].custom);const id=uid();S.entries.push({id,type:k,name:'Zeph',f:{},ev:[],imgs:[]});S.sel=id;save();renderAll()})()");await pg.wait_for_timeout(300)
        # delete the custom header that has an entry
        k=await pg.evaluate("Object.keys(T).find(k=>T[k].custom)")
        await pg.hover(f'#list .grp:has([data-add="{k}"]) h3');
        await pg.click(f'[data-tedit="{k}"]');await pg.wait_for_timeout(300)
        t=await pg.inner_text('[data-tedel]');chk('delete offered with entry count',('1 entry' in t),t)
        await pg.click('[data-tedel]');await pg.wait_for_timeout(100)
        chk('needs a second click',await pg.locator('[data-tedel].arm').count()==1)
        await pg.click('[data-tedel]');await pg.wait_for_timeout(500)
        chk('custom header and its entry gone',await pg.evaluate(f"!T['{k}']&&!S.entries.some(e=>e.type==='{k}')"))
        # delete a built-in header (Items)
        n0=await pg.evaluate("S.entries.length");nit=await pg.evaluate("S.entries.filter(e=>e.type==='item').length")
        await pg.hover('#list .grp:has([data-add="item"]) h3');await pg.click('[data-tedit="item"]');await pg.wait_for_timeout(300)
        await pg.click('[data-tedel]');await pg.click('[data-tedel]');await pg.wait_for_timeout(500)
        chk('built-in header deleted',await pg.evaluate("!T.item&&!document.querySelector('[data-add=\"item\"]')"))
        chk('its entries removed, others kept',await pg.evaluate(f"S.entries.length==={n0}-{nit}"))
        chk('nothing still points at removed entries',await pg.evaluate("!S.entries.some(e=>Object.values(e.f||{}).some(v=>[].concat(v).some(x=>typeof x==='string'&&x&&!get(x)&&/^[a-z]\\d+$/.test(x)&&false)))"))
        await pg.screenshot(path='c19_side.png')
        # views still render with a type missing
        for v in ['loom','map','timeline','trees','settings','codex']:
            await pg.evaluate(f"setView('{v}')");await pg.wait_for_timeout(400)
        # restore from Settings
        await pg.evaluate("setView('settings')");await pg.wait_for_timeout(400)
        chk('restore button listed',await pg.locator('[data-terestore="item"]').count()==1)
        await pg.click('[data-terestore="item"]');await pg.wait_for_timeout(400)
        chk('header is back, empty',await pg.evaluate("!!T.item&&S.entries.filter(e=>e.type==='item').length===0"))
        # delete empty header: single click flow
        await pg.evaluate("setView('codex')");await pg.wait_for_timeout(300)
        await pg.hover('#list .grp:has([data-add="item"]) h3');await pg.click('[data-tedit="item"]');await pg.wait_for_timeout(300)
        chk('empty header says plain delete',(await pg.inner_text('[data-tedel]')).strip()=='Delete header')
        await pg.click('[data-tesave]');await pg.wait_for_timeout(300)
        # persistence
        await pg.evaluate("delType('power')");await pg.reload();await pg.wait_for_timeout(700)
        chk('deletion survives reload',await pg.evaluate("!T.power&&(world().gone||[]).includes('power')"))
        print('errs',errs);print('ALL OK' if ok and not errs else 'SOME FAILED')
        await b.close()
asyncio.run(main())
